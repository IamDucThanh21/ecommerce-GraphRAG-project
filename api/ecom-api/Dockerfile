FROM python:3.13.12

WORKDIR /app

# Cài dependencies trước để tận dụng Docker layer cache
COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "ecom_manager.main:app", "--host", "0.0.0.0", "--port", "8000", "--app-dir", "src"]