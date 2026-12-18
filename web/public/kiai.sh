#!/bin/sh
# KiAi Launcher for Linux
# Checks if port 18743 is free, starts kiai-desktop, opens browser

PORT=18743
EXE="kiai-desktop"
URL="http://127.0.0.1:$PORT"

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# Check if port is already in use
if ss -ltn "sport = :$PORT" 2>/dev/null | grep -q ":$PORT"; then
    PID=$(ss -ltnp "sport = :$PORT" 2>/dev/null | grep -oP 'pid=\K\d+' | head -1)
    echo "KiAi ya esta corriendo (PID $PID en puerto $PORT)."
    echo ""
    echo "Abriendo navegador en $URL..."
    xdg-open "$URL" >/dev/null 2>&1 &
    exit 0
fi

# Check if executable exists
if [ ! -x "$EXE" ]; then
    echo "Error: No se encontro $EXE en $SCRIPT_DIR"
    echo "Asegurate de que $EXE esta junto a este launcher y tiene permisos de ejecucion (chmod +x $EXE)."
    exit 1
fi

echo "Iniciando KiAi Desktop en puerto $PORT..."

# Start the server in background
./"$EXE" &
SERVER_PID=$!

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "Deteniendo KiAi Desktop (PID $SERVER_PID)..."
    kill $SERVER_PID 2>/dev/null
    wait $SERVER_PID 2>/dev/null
    echo "KiAi Desktop detenido. Camara liberada."
    exit 0
}

# Trap signals for clean teardown
trap cleanup INT TERM EXIT

# Wait a moment for server to start
sleep 2

# Check if server is still running
if ! kill -0 $SERVER_PID 2>/dev/null; then
    echo "Error: El servidor no pudo iniciarse."
    exit 1
fi

echo "Abriendo navegador en $URL..."
xdg-open "$URL" >/dev/null 2>&1 &

echo ""
echo "KiAi Desktop iniciado (PID $SERVER_PID)."
echo "Presiona Ctrl+C para detener y liberar la camara."
echo ""

# Wait for server process (will be interrupted by trap on Ctrl+C)
wait $SERVER_PID