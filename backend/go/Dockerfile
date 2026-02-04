FROM golang:1.21-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 go build -o alerter ./cmd/alerter

FROM alpine:latest

WORKDIR /app
COPY --from=builder /app/alerter .

EXPOSE 3002

CMD ["./alerter"]
