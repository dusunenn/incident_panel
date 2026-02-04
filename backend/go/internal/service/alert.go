package service

import (
	"context"
	"encoding/json"
	"os"
	"time"

	"github.com/redis/go-redis/v9"
)

type AlertService struct {
	redis *redis.Client
}

type Alert struct {
	ID        int       `json:"id"`
	Message   string    `json:"message"`
	Level     string    `json:"level"`
	CreatedAt time.Time `json:"created_at"`
}

func NewAlertService() *AlertService {
	redisURL := os.Getenv("REDIS_URL")
	if redisURL == "" {
		redisURL = "redis://localhost:6379"
	}

	opt, _ := redis.ParseURL(redisURL)
	client := redis.NewClient(opt)

	return &AlertService{redis: client}
}

func (s *AlertService) SaveAlert(alert Alert) error {
	ctx := context.Background()
	data, _ := json.Marshal(alert)
	return s.redis.LPush(ctx, "alerts", data).Err()
}

func (s *AlertService) GetAlerts(count int64) ([]Alert, error) {
	ctx := context.Background()
	data, err := s.redis.LRange(ctx, "alerts", 0, count-1).Result()
	if err != nil {
		return nil, err
	}

	alerts := make([]Alert, len(data))
	for i, d := range data {
		json.Unmarshal([]byte(d), &alerts[i])
	}
	return alerts, nil
}
