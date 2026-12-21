FROM python:3.13-alpine
WORKDIR /app
COPY dist/ ./dist/
COPY serve.py ./
USER 65532:65532
EXPOSE 8080
CMD ["python", "-B", "serve.py"]
