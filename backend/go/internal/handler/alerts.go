package handler

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	"github.com/gorilla/mux"
	"github.com/redis/go-redis/v9"
)

type Alert struct {
	ID        int       `json:"id"`
	Message   string    `json:"message"`
	Level     string    `json:"level"`
	CreatedAt time.Time `json:"created_at"`
}

var rdb *redis.Client
var ctx = context.Background()

func init() {
	redisURL := os.Getenv("REDIS_URL")
	if redisURL == "" {
		redisURL = "redis://localhost:6379"
	}

	opt, err := redis.ParseURL(redisURL)
	if err != nil {
		rdb = redis.NewClient(&redis.Options{Addr: "localhost:6379"})
	} else {
		rdb = redis.NewClient(opt)
	}

	go seedSampleAlerts()
}

func seedSampleAlerts() {
	time.Sleep(2 * time.Second)

	count, _ := rdb.LLen(ctx, "alerts").Result()
	if count > 0 {
		return
	}

	sampleAlerts := []Alert{
		{ID: 1, Message: "High CPU usage detected on worker-3", Level: "warning", CreatedAt: time.Now().Add(-4 * time.Hour)},
		{ID: 2, Message: "Database replica lag exceeds 10 seconds", Level: "warning", CreatedAt: time.Now().Add(-3 * time.Hour)},
		{ID: 3, Message: "Payment gateway timeout rate increased", Level: "critical", CreatedAt: time.Now().Add(-2 * time.Hour)},
		{ID: 4, Message: "SSL certificate expires in 7 days", Level: "info", CreatedAt: time.Now().Add(-1 * time.Hour)},
		{ID: 5, Message: "Disk usage above 80% on logs volume", Level: "warning", CreatedAt: time.Now().Add(-30 * time.Minute)},
		{ID: 6, Message: "Unusual traffic spike from IP range", Level: "error", CreatedAt: time.Now().Add(-15 * time.Minute)},
	}

	for i := len(sampleAlerts) - 1; i >= 0; i-- {
		data, _ := json.Marshal(sampleAlerts[i])
		rdb.LPush(ctx, "alerts", data)
	}
	log.Println("Sample alerts seeded")
}

func GetAlerts(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	data, err := rdb.LRange(ctx, "alerts", 0, 99).Result()
	if err != nil {
		json.NewEncoder(w).Encode([]Alert{})
		return
	}

	alerts := make([]Alert, 0, len(data))
	for _, d := range data {
		var alert Alert
		if json.Unmarshal([]byte(d), &alert) == nil {
			alerts = append(alerts, alert)
		}
	}

	json.NewEncoder(w).Encode(alerts)
}

func CreateAlert(w http.ResponseWriter, r *http.Request) {
	var alert Alert
	if err := json.NewDecoder(r.Body).Decode(&alert); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	count, _ := rdb.LLen(ctx, "alerts").Result()
	alert.ID = int(count) + 1
	alert.CreatedAt = time.Now()

	if alert.Level == "" {
		alert.Level = "info"
	}

	data, _ := json.Marshal(alert)
	rdb.LPush(ctx, "alerts", data)
	rdb.LTrim(ctx, "alerts", 0, 999)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(alert)
}

func DeleteAlert(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid ID", http.StatusBadRequest)
		return
	}

	data, _ := rdb.LRange(ctx, "alerts", 0, -1).Result()
	rdb.Del(ctx, "alerts")

	for _, d := range data {
		var alert Alert
		if json.Unmarshal([]byte(d), &alert) == nil && alert.ID != id {
			rdb.RPush(ctx, "alerts", d)
		}
	}

	w.WriteHeader(http.StatusNoContent)
}
