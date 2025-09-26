#!/bin/bash

# Get current version
current_version=$(jq -r '.version' package.json)

# Split version into parts
IFS='.' read -r major minor patch <<< "$current_version"

# Increment major version
new_major=$((major + 1))
new_version="$new_major.0.0"

# Update package.json
jq --arg new_version "$new_version" '.version = $new_version' package.json > tmp.json && mv tmp.json package.json

echo "Version bumped to $new_version"