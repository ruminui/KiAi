#!/bin/bash
# KiAi Linux Installer
# Instala KiAi en ~/.local/bin y valida grupo video
# Verifica dependencias (python3/go) y ofrece instalación con confirmación [s/n]

set -e

BINARY="KiAi-linux"
INSTALL_DIR="$HOME/.local/bin"
DESKTOP_FILE="$HOME/.local/share/applications/kiai.desktop"

echo "=== KiAi Linux Installer ==="
echo "Binary: $BINARY"
echo "Install dir: $INSTALL_DIR"
echo ""

# Check if binary exists
if [ ! -f "$BINARY" ]; then
    echo "ERROR: $BINARY no encontrado en el directorio actual"
    exit 1
fi

# Check dependencies
echo "=== Verificando dependencias ==="
MISSING_DEPS=()

if ! command -v python3 &> /dev/null; then
    MISSING_DEPS+=("python3")
fi

if ! command -v go &> /dev/null; then
    MISSING_DEPS+=("go")
fi

if [ ${#MISSING_DEPS[@]} -gt 0 ]; then
    echo "⚠ Dependencias faltantes: ${MISSING_DEPS[*]}"
    echo "  Se requieren para: python3 (servidor web PWA), go (rebuild si necesario)"
    read -p "¿Deseas instalar las dependencias faltantes? [s/n] " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Ss]$ ]]; then
        echo "Instalando dependencias..."
        if command -v apt &> /dev/null; then
            sudo apt update && sudo apt install -y ${MISSING_DEPS[@]}
        elif command -v dnf &> /dev/null; then
            sudo dnf install -y ${MISSING_DEPS[@]}
        elif command -v pacman &> /dev/null; then
            sudo pacman -S --noconfirm ${MISSING_DEPS[@]}
        elif command -v zypper &> /dev/null; then
            sudo zypper install -y ${MISSING_DEPS[@]}
        else
            echo "⚠ No se pudo detectar gestor de paquetes. Instala manualmente: ${MISSING_DEPS[*]}"
        fi
    else
        echo "⚠ Continuando sin instalar dependencias. Algunas funciones pueden no estar disponibles."
    fi
else
    echo "✓ Todas las dependencias presentes: python3, go"
fi

echo ""
echo "=== Verificando grupo video ==="
if groups | grep -q '\bvideo\b'; then
    echo "✓ Usuario ya está en grupo 'video'"
else
    echo "⚠ Usuario NO está en grupo 'video'"
    echo "  Ejecuta: sudo gpasswd -a \$USER video"
    echo "  Luego haz logout/login o: newgrp video"
fi

echo ""
read -p "¿Continuar con la instalación? [s/n] " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Ss]$ ]]; then
    echo "Instalación cancelada."
    exit 0
fi

# Create install directory
mkdir -p "$INSTALL_DIR"

# Copy binary
cp "$BINARY" "$INSTALL_DIR/KiAi"
chmod +x "$INSTALL_DIR/KiAi"

# Create desktop entry
mkdir -p "$(dirname "$DESKTOP_FILE")"
cat > "$DESKTOP_FILE" << EOF
[Desktop Entry]
Name=KiAi
Comment=Coach de movimiento con IA local
Exec=$INSTALL_DIR/KiAi
Icon=preferences-system
Terminal=false
Type=Application
Categories=Education;Sports;
StartupNotify=false
EOF

# Add to PATH if not already
if [[ ":$PATH:" != *":$INSTALL_DIR:"* ]]; then
    echo "⚠ Añade $INSTALL_DIR a tu PATH:"
    echo "  echo 'export PATH=\"\$PATH:$INSTALL_DIR\"' >> ~/.bashrc"
    echo "  source ~/.bashrc"
fi

echo ""
echo "✅ Instalación completada"
echo "  Ejecuta: KiAi"
echo "  O busca 'KiAi' en tu menú de aplicaciones"