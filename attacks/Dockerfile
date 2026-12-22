FROM python:3.11-slim

WORKDIR /app

COPY pyproject.toml README.md ./
COPY core ./core
COPY shared ./shared
COPY services ./services
COPY scripts ./scripts
COPY attacks ./attacks

RUN pip install --no-cache-dir -e .

EXPOSE 8004

CMD ["uvicorn", "attacks.app:app", "--factory", "--host", "0.0.0.0", "--port", "8004"]
