# Build context = repo root (needed for lib/)
FROM python:3.13.12-slim
WORKDIR /app
ENV PYTHONUNBUFFERED=1 PYTHONPATH=/app/src

COPY api/ecom-api/requirements.txt .
COPY lib/fluvius lib/fluvius
RUN pip install --no-cache-dir ./lib/fluvius -r requirements.txt

COPY api/ecom-api/src src

EXPOSE 8000
CMD ["uvicorn", "ecom_manager.main:app", "--host", "0.0.0.0", "--port", "8000"]