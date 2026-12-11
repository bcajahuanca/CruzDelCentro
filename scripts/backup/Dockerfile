FROM postgres:18-alpine

RUN apk add --no-cache curl

WORKDIR /backup

COPY backup.sh /backup/backup.sh

RUN chmod +x /backup/backup.sh

CMD ["/backup/backup.sh"]