# Compila y prueba el gestor; el resultado es un único binario estático:
#   docker build -o dist lab-runner
FROM golang:1.26-trixie AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download && go mod verify
COPY . .
RUN go vet ./... && go test ./... \
    && CGO_ENABLED=0 go build -trimpath -ldflags='-s -w' -o /out/lab-runner .

FROM scratch
COPY --from=build /out/lab-runner /lab-runner
