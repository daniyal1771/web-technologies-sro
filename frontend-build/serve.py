"""Запуск собранного React-клиента BookNest на http://localhost:5173 (нужен только Python).

python serve.py
Неизвестные адреса (например /books/3) отдают index.html — так работает маршрутизация React Router.
"""

import http.server
from functools import partial
from pathlib import Path

SITE = Path(__file__).resolve().parent / "site"


class SpaHandler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):  # type: ignore[no-untyped-def]
        path = Path(self.translate_path(self.path))
        if not path.exists():
            self.path = "/index.html"
        return super().send_head()


if __name__ == "__main__":
    server = http.server.ThreadingHTTPServer(("localhost", 5173), partial(SpaHandler, directory=str(SITE)))
    print("Клиент BookNest: http://localhost:5173  (остановить: Ctrl+C)")
    server.serve_forever()
