# Micro:bit - Projekt gry

Głównym celem projektu jest stworzenie gry zręcznościowej na platformie Micro:bit oraz wdrożenie i przetestowanie systemu rejestracji i prezentacji wyników gracza w systemie rankingowym, dostępnym przez Internet jak i na urządzeniu fizycznym.

## Cele projektu + Technologie

* **Integracja sprzętu z siecią:** Micro:bit nie ma dostępu do Internetu, dlatego wynik i identyfikator gracza są wysyłane przez port szeregowy (UART przez USB) do komputera. Rolę pośrednika (bridge'a) pełni strona WWW, która odczytuje dane z portu szeregowego (Web Serial API) i przesyła je do API.
* **Budowa bezpiecznego REST API:** Stworzenie backendu (Node.js, funkcje serverless na Vercel) odpowiedzialnego za przyjmowanie, walidację oraz zapis danych napływających z kontrolera, a także za odczyt rankingu.
* **Trwałość danych (Persystencja):** Wykorzystanie relacyjnej bazy danych (PostgreSQL w usłudze Supabase) do trwałego przechowywania wyników graczy. Odczyt rankingu jest publiczny, a zapis możliwy tylko z poziomu serwera (Row Level Security i klucz serwerowy).
* Stworzenie interfejsu webowego (HTML/JS) umożliwiającego przeglądanie aktualnego rankingu z poziomu przeglądarki internetowej.
* Zbudowanie fizycznego modułu wyświetlającego (micro:bit), który pobiera z API i prezentuje zestawienie najlepszych graczy.
* Łatwe wdrażanie (Vercel): Hosting w chmurze, dzięki któremu cały projekt (strona i API) można wdrożyć jednym poleceniem, a lokalnie uruchomić poleceniem `vercel dev`. Klucze i adresy nie są przechowywane w kodzie, tylko w zmiennych środowiskowych.

## Przepływ danych

```
[ Micro:bit (Gra) ] ──(UART/USB)──> [ Pośrednik / Bridge (strona WWW) ]
                                             │
                                         (HTTP POST)
                                             │
                                             ▼
                                 [ Funkcje API (Vercel) ]
                                             │
                                      (Zapis / Odczyt)
                                             │
                                             ▼
                              [ Baza Danych (PostgreSQL / Supabase) ]
                                             │
                       ┌─────────────────────┴─────────────────────┐
                       │ (HTTP GET)                                │ (HTTP GET)
                       ▼                                           ▼
            [ Strona WWW (Ranking) ]                    [ Fizyczny Ekran Rankingu ]
```

## Backend i Baza danych

Sercem projektu są funkcje API napisane w Node.js i hostowane na Vercel. Serwer udostępnia endpointy RESTful służące do komunikacji ze sprzętem oraz aplikacjami klienckimi:

| Metoda | Endpoint | Opis |
|--------|----------|------|
| `POST` | `/api/score` | Rejestracja nowego wyniku uzyskanego podczas rozgrywki (`player_id`, `score`), z walidacją danych |
| `GET` | `/api/ranking` | Pobranie aktualnej tabeli liderów (TOP 10) |

Dane przechowywane są w tabeli `scores` (`id`, `player_id`, `score`, `created_at`) w bazie PostgreSQL w Supabase.

## Uruchomienie

```
npm install
vercel dev
```

Wymagane zmienne środowiskowe (plik `.env` lokalnie, ustawienia projektu w Vercel po wdrożeniu): `SUPABASE_URL` i `SUPABASE_SECRET_KEY`. Wdrożenie produkcyjne: `vercel --prod`.
