#!/bin/bash
# KiAi Linux Installer
# Instala KiAi en ~/.local/bin y valida grupo video

set -e

BINARY="KiAi-linux"
INSTALL_DIR="$HOME/.local/bin"
DESKTOP_FILE="$HOME/.local/share/applications/kiai.desktop"

echo "=== KiAi Linux Installer ==="
echo "Binary: $BINARY"
echo "Install dir: $INSTALL_DIR"

# Check if binary exists
if [ ! -f "$BINARY" ]; then
    echo "ERROR: $BINARY no encontrado en el directorio actual"
    exit 1
fi

# Create install directory
mkdir -p "$INSTALL_DIR"

# Copy binary
cp "$BINARY" "$INSTALL_DIR/KiAi"
chmod +x "$INSTALL_DIR/KiAi"

# Check video group
if groups | grep -q '\bvideo\b'; then
    echo "✓ Usuario ya está en grupo 'video'"
else
    echo "⚠ Usuario NO está en grupo 'video'"
    echo "  Ejecuta: sudo gpasswd -a \$USER video"
    echo "  Luego haz logout/login o: newgrp video"
fi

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