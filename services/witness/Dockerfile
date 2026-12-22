FROM python:3.11-slim

WORKDIR /app

COPY pyproject.toml README.md ./
COPY core ./core
COPY shared ./shared
COPY services/witness ./services/witness

RUN pip install --no-cache-dir -e .

EXPOSE 8005

CMD ["uvicorn", "services.witness.app:app", "--factory", "--host", "0.0.0.0", "--port", "8005"]
