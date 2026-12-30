#!/bin/bash
exec /opt/keycloak/bin/kc.sh start --optimized --import-realm --http-port="${PORT:-8080}"
