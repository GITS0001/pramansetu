FROM python:3.11-slim

WORKDIR /app

COPY pyproject.toml README.md ./
COPY core ./core
COPY shared ./shared
COPY services/log ./services/log
COPY scripts/registrar.py ./scripts/registrar.py

RUN pip install --no-cache-dir -e .

EXPOSE 8001

CMD ["uvicorn", "services.log.app:app", "--factory", "--host", "0.0.0.0", "--port", "8001"]
