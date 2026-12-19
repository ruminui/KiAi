#!/bin/sh
# KiAi Universal Launcher for Linux/macOS
# Detects platform/arch, checks port 18743, starts correct binary, opens browser

PORT=18743
URL="http://127.0.0.1:$PORT"

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# Detect OS and architecture
OS="$(uname -s)"
ARCH="$(uname -m)"

case "$OS" in
    Linux)
        case "$ARCH" in
            x86_64|amd64) EXE="linux/amd64/KiAi" ;;
            aarch64|arm64) EXE="linux/arm64/KiAi" ;;
            *) echo "Arquitectura Linux no soportada: $ARCH"; exit 1 ;;
        esac
        ;;
    Darwin)
        case "$ARCH" in
            x86_64) EXE="darwin/amd64/KiAi" ;;
            arm64) EXE="darwin/arm64/KiAi" ;;
            *) echo "Arquitectura macOS no soportada: $ARCH"; exit 1 ;;
        esac
        ;;
    *)
        echo "SO no soportado: $OS"
        exit 1
        ;;
esac

# Check if port is already in use
if ss -ltn "sport = :$PORT" 2>/dev/null | grep -q ":$PORT"; then
    PID=$(ss -ltnp "sport = :$PORT" 2>/dev/null | grep -oP 'pid=\K\d+' | head -1)
    echo "KiAi ya esta corriendo (PID $PID en puerto $PORT)."
    echo ""
    echo "Abriendo navegador en $URL..."
    if command -v xdg-open >/dev/null 2>&1; then
        xdg-open "$URL" >/dev/null 2>&1 &
    elif command -v open >/dev/null 2>&1; then
        open "$URL" >/dev/null 2>&1 &
    fi
    exit 0
fi

# Check if executable exists
if [ ! -x "$EXE" ]; then
    echo "Error: No se encontro $EXE en $SCRIPT_DIR"
    echo "Estructura esperada:"
    echo "  $SCRIPT_DIR/$EXE"
    exit 1
fi

echo "Iniciando KiAi Desktop ($OS/$ARCH) en puerto $PORT..."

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
if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 &
elif command -v open >/dev/null 2>&1; then
    open "$URL" >/dev/null 2>&1 &
fi

echo ""
echo "KiAi Desktop iniciado (PID $SERVER_PID) — $OS/$ARCH."
echo "Presiona Ctrl+C para detener y liberar la camara."
echo ""

# Wait for server process (will be interrupted by trap on Ctrl+C)
wait $SERVER_PID