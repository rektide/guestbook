#!/bin/bash

# Script to retrieve and generate SRI (Subresource Integrity) hashes
# for all external and local resources

set -e

BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== SRI Hash Generator ===${NC}\n"

# Function to generate SRI hash from a URL
generate_sri_from_url() {
    local url="$1"
    local name="$2"
    
    echo -e "${YELLOW}Fetching:${NC} $name"
    echo -e "${YELLOW}URL:${NC} $url"
    
    # Download the file and compute SHA-384 hash
    local hash=$(curl -sL "$url" | openssl dgst -sha384 -binary | openssl base64 -A)
    
    if [ -z "$hash" ]; then
        echo -e "${RED}ERROR: Failed to generate hash${NC}\n"
        return 1
    fi
    
    echo -e "${GREEN}integrity=\"sha384-$hash\"${NC}\n"
}

# Function to generate SRI hash from a local file
generate_sri_from_file() {
    local filepath="$1"
    local name="$2"
    
    if [ ! -f "$filepath" ]; then
        echo -e "${YELLOW}WARNING:${NC} File not found: $filepath\n"
        return 1
    fi
    
    echo -e "${YELLOW}Processing:${NC} $name"
    echo -e "${YELLOW}File:${NC} $filepath"
    
    # Compute SHA-384 hash
    local hash=$(openssl dgst -sha384 -binary "$filepath" | openssl base64 -A)
    
    if [ -z "$hash" ]; then
        echo -e "${RED}ERROR: Failed to generate hash${NC}\n"
        return 1
    fi
    
    echo -e "${GREEN}integrity=\"sha384-$hash\"${NC}\n"
}

# Process local resources
echo -e "${BLUE}=== Local Resources ===${NC}\n"

if [ -f "dist/client.js" ]; then
    generate_sri_from_file "dist/client.js" "Client Bundle"
else
    echo -e "${YELLOW}NOTE: dist/client.js not found. Run build first.${NC}\n"
fi

# Process external resources
echo -e "${BLUE}=== External Resources ===${NC}\n"

generate_sri_from_url "https://esm.sh/preact@10.24.3" "Preact"
generate_sri_from_url "https://esm.sh/@preact/signals@1.3.2" "Preact Signals"
generate_sri_from_url "https://esm.sh/htm@3.1.1/preact?deps=preact@10.24.3" "HTM for Preact"

echo -e "${BLUE}=== Complete ===${NC}"
echo -e "\nCopy the integrity attributes above and add them to your HTML files."
echo -e "Example: <link rel=\"modulepreload\" href=\"...\" ${GREEN}integrity=\"sha384-...\"${NC} crossorigin=\"anonymous\">"
