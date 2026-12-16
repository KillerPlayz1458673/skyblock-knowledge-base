FROM python:3.13-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_DISABLE_PIP_VERSION_CHECK=1
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && groupadd --system skyblock && useradd --system --gid skyblock --no-create-home skyblock
COPY --chown=skyblock:skyblock --chmod=644 catalog.py main.py game_data.py item_links.py world_data.py world_records.json ./
RUN chmod 755 /app
USER skyblock
# Fail the image build if the runtime user cannot import the application.
RUN python -c "import main; import catalog"
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--no-access-log"]
