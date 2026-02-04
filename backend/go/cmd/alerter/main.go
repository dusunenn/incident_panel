package main

import (
	"log"
	"net/http"
	"os"

	"github.com/gorilla/mux"
	"incident-alerter/internal/handler"
)

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func main() {
	r := mux.NewRouter()

	r.HandleFunc("/health", handler.Health).Methods("GET")
	r.HandleFunc("/api/alerts", handler.GetAlerts).Methods("GET", "OPTIONS")
	r.HandleFunc("/api/alerts", handler.CreateAlert).Methods("POST", "OPTIONS")
	r.HandleFunc("/api/alerts/{id}", handler.DeleteAlert).Methods("DELETE", "OPTIONS")

	port := os.Getenv("GO_PORT")
	if port == "" {
		port = "3002"
	}

	log.Printf("Alerter service running on port %s", port)
	log.Fatal(http.ListenAndServe(":"+port, corsMiddleware(r)))
}
