FROM postgres:18-alpine

WORKDIR /backup

COPY backup.sh /backup/backup.sh

RUN chmod +x /backup/backup.sh

CMD ["/backup/backup.sh"]