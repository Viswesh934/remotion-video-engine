FROM public.ecr.aws/lambda/python:3.12

ENV HF_HOME=/var/task/hf-cache
ENV TOKENIZERS_PARALLELISM=false
ENV PIP_NO_CACHE_DIR=1

COPY requirements.txt ${LAMBDA_TASK_ROOT}/
RUN pip install --upgrade pip && \
    pip install torch --index-url https://download.pytorch.org/whl/cpu && \
    pip install -r ${LAMBDA_TASK_ROOT}/requirements.txt

# Pre-bake Pocket TTS weights at build time using a BuildKit secret so the
# Hugging Face token never lands in image layers or Lambda runtime env vars.
RUN --mount=type=secret,id=hf_token \
    mkdir -p ${HF_HOME} && \
    HF_TOKEN="$(cat /run/secrets/hf_token)" python3 -c "from pocket_tts import TTSModel; TTSModel.load_model()" && \
    chmod -R a+rX ${HF_HOME}

COPY app.py ${LAMBDA_TASK_ROOT}/

CMD ["app.handler"]
