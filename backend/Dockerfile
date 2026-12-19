FROM python:3.13-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_DISABLE_PIP_VERSION_CHECK=1
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && groupadd --system skyblock && useradd --system --gid skyblock --no-create-home skyblock
COPY --chown=skyblock:skyblock --chmod=644 catalog.py main.py profile_data.py game_data.py collection_data.py item_links.py item_artwork.py world_data.py world_records.json neu_data.py NEU-LICENSE.txt ./
RUN chmod 755 /app
USER skyblock
# Fail the image build if the runtime user cannot import the application.
RUN python -c "import main; import catalog; from world_data import load_records, expand_recipe; rows=load_records(); result=expand_recipe(rows, 'super-compactor-3000', 1); assert {r['name']:r['quantity'] for r in result['materials']} == {'Cobblestone':36960,'Redstone Dust':5280}"
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--no-access-log"]
