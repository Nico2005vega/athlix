# Etapa 1: dependencias (se cachea si requirements.txt no cambia)
FROM python:3.11-slim AS deps
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Etapa 2: imagen final
FROM python:3.11-slim
WORKDIR /app
COPY --from=deps /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages
COPY --from=deps /usr/local/bin /usr/local/bin
COPY . .

ENV ML_ENV=production
ENV ML_PORT=8000

EXPOSE 8000
CMD ["python", "main.py"]
