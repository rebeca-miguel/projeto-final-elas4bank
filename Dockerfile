# Etapa 1: Build do Front-end (React + Vite)
FROM node:20-alpine AS frontend-build
WORKDIR /app
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm install
COPY frontend ./frontend
RUN cd frontend && npm run build
RUN mkdir -p /app/static_out && \
    if [ -d "/app/frontend/dist" ]; then cp -r /app/frontend/dist/* /app/static_out/; \
    elif [ -d "/app/frontend/build" ]; then cp -r /app/frontend/build/* /app/static_out/; \
    elif [ -d "/app/src/main/resources/static" ]; then cp -r /app/src/main/resources/static/* /app/static_out/; \
    else echo "Pasta de build nao encontrada:" && find /app -maxdepth 4 && exit 1; fi

# Etapa 2: Build do Back-end (Maven + Java 21)
FROM maven:3.9.9-eclipse-temurin-21 AS backend-build
WORKDIR /app
COPY pom.xml .
COPY src ./src
COPY --from=frontend-build /app/static_out ./src/main/resources/static
RUN mvn clean package -Dmaven.test.skip=true

# Etapa 3: Imagem final leve para o Render (Java 21)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=backend-build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]