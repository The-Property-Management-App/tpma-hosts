FROM quay.io/keycloak/keycloak:26.8.2 AS builder
ENV KC_DB=postgres
ENV KC_HEALTH_ENABLED=true
COPY themes /opt/keycloak/themes
RUN /opt/keycloak/bin/kc.sh build

FROM quay.io/keycloak/keycloak:26.8.2
COPY --from=builder /opt/keycloak/ /opt/keycloak/
COPY realm/tpma-realm.json /opt/keycloak/data/import/tpma-realm.json
COPY --chmod=755 start.sh /opt/keycloak/start.sh
ENV KC_CACHE=local
ENTRYPOINT ["/opt/keycloak/start.sh"]
