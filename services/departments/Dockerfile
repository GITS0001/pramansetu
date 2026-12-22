FROM python:3.11-slim

WORKDIR /app

COPY pyproject.toml README.md ./
COPY core ./core
COPY shared ./shared
COPY services/departments ./services/departments

RUN pip install --no-cache-dir -e .

EXPOSE 8002

CMD ["uvicorn", "services.departments.app:app", "--factory", "--host", "0.0.0.0", "--port", "8002"]
