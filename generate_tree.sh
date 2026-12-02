#!/bin/bash

OUTPUT_FILE="STRUCTURE.md"
ROOT_DIR="."

echo '```bash' > "$OUTPUT_FILE"
echo "." >> "$OUTPUT_FILE"

print_tree() {
    local DIR="$1"
    local PREFIX="$2"

    # Carpetas primero
    while IFS= read -r folder; do
        local BASENAME
        BASENAME=$(basename "$folder")

        if [[ "$BASENAME" == "node_modules" || "$BASENAME" == ".next" || "$BASENAME" == ".git" || "$BASENAME" == ".vercel" || "$BASENAME" == "coverage" ]]; then
            continue
        fi

        echo "${PREFIX}|-- $BASENAME/" >> "$OUTPUT_FILE"
        print_tree "$DIR/$BASENAME" "$PREFIX|   "
    done < <(find "$DIR" -mindepth 1 -maxdepth 1 -type d -print | sort)

    # Archivos
    while IFS= read -r file; do
        local BASENAME
        BASENAME=$(basename "$file")

        if [[ "$BASENAME" == .env* && "$BASENAME" != ".env.example" ]]; then
            continue
        fi

        echo "${PREFIX}|-- $BASENAME" >> "$OUTPUT_FILE"
    done < <(find "$DIR" -mindepth 1 -maxdepth 1 -type f -print | sort)
}

print_tree "$ROOT_DIR" ""

echo '```' >> "$OUTPUT_FILE"

echo "✅ Árbol creado en $OUTPUT_FILE"
