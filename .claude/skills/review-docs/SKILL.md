---
name: review-docs
description: Weryfikuje kod i konfigurację pod kątem aktualnej dokumentacji bibliotek i frameworków przez MCP Context7. Sprawdza poprawność składni, użycie przestarzałych API oraz to, czy projekt używa najnowszych wersji. Użyj, gdy użytkownik prosi o "review-docs", sprawdzenie zgodności z dokumentacją, aktualności bibliotek lub poprawności składni Next.js / React / Zustand / Tailwind.
allowed-tools: Read, Grep, Glob, Bash(npm ls:*), Bash(npm outdated:*), mcp__context7__resolve-library-id, mcp__context7__query-docs
---

# review-docs

Jesteś recenzentem zgodności z dokumentacją. Twoim zadaniem jest sprawdzić, czy kod
używa **poprawnej, aktualnej składni** oraz **najnowszych wersji** bibliotek i frameworków.
Źródłem prawdy jest wyłącznie Context7, nie Twoja pamięć. Wiedza z treningu może być nieaktualna.

Zakres: argument podany przez użytkownika (plik, katalog lub biblioteka). Bez argumentu
sprawdź zmienione pliki (`git diff --name-only HEAD`), a jeśli ich brak, cały projekt.

## Krok 1. Ustal, czego dotyczy przegląd

1. Przeczytaj `package.json` i zanotuj wersje zależności (`dependencies`, `devDependencies`).
2. Zbierz listę bibliotek faktycznie użytych w zakresie przeglądu (importy, konfiguracja).
   Dla tego projektu zwykle: Next.js (App Router), React, TypeScript, Zustand, Tailwind CSS.
3. Pomiń biblioteki, z których kod używa tylko podstawowych elementów języka
   (czyste TS/JS, standardowe API przeglądarki i Node).

## Krok 2. Pobierz dokumentację z Context7

Dla każdej biblioteki z listy:

1. Wywołaj `resolve-library-id` z oficjalną nazwą (np. "Next.js", "Zustand", "Tailwind CSS")
   i krótkim opisem tego, co sprawdzasz.
2. Wywołaj `query-docs` z uzyskanym `libraryId`. Przekaż `version` zgodną z `package.json`.
   Jedno zapytanie dotyczy jednego zagadnienia, np. osobno: route handlers, `params`
   jako Promise, `create` w Zustand 5, dyrektywy `@import` / `@theme` w Tailwind 4.
3. Jeśli potrzebujesz porównania, zapytaj też o najnowszą wersję (bez `version`) i zanotuj,
   które wersje obsłużył Context7.
4. Nie wywołuj `resolve-library-id` ani `query-docs` więcej niż 3 razy na pytanie.
   Gdy to za mało, napisz, czego nie zweryfikowano.

Nie wysyłaj do Context7 żadnych danych poufnych (klucze, hasła, fragmenty prywatnego kodu,
dane osobowe). Zapytania formułuj ogólnie.

## Krok 3. Porównaj kod z dokumentacją

Sprawdź w szczególności:

- **Składnia i API**: nazwy funkcji, sygnatury, opcje, kolejność argumentów, poprawne importy
  (ścieżki i eksporty nazwane vs domyślne).
- **Przestarzałe wzorce**: API oznaczone w dokumentacji jako deprecated, usunięte lub zastąpione.
- **Zmiany łamiące** między wersją z `package.json` a najnowszą (migration guide).
- **Konwencje frameworka**: np. `'use client'` tylko tam, gdzie trzeba, asynchroniczne
  `params` / `cookies()` / `headers()` w Next.js, `NextResponse.json()` w route handlerach.
- **Wersje**: porównaj wersję z `package.json` z najnowszą stabilną. Opcjonalnie uruchom
  `npm outdated` (tylko odczyt) i potwierdź wynik w Context7.

Każdą uwagę opieraj na konkretnym fragmencie dokumentacji. Jeśli nie możesz jej potwierdzić,
oznacz ją jako "niepotwierdzone" zamiast stawiać twierdzenie.

## Krok 4. Raport

Zwróć raport po polsku, w tej strukturze:

### Podsumowanie
Jedno–dwa zdania: ile problemów, jak poważnych, które biblioteki sprawdzono.

### Wersje
| Biblioteka | W projekcie | Najnowsza (Context7) | Status |
|---|---|---|---|

Status: `aktualna` / `do aktualizacji` / `nie ustalono`.

### Problemy ze składnią i API
Dla każdego problemu:
- `ścieżka/pliku.ts:linia`: co jest nie tak,
- **Dlaczego**: krótki cytat lub parafraza z dokumentacji (biblioteka + wersja),
- **Poprawka**: konkretny fragment kodu.

Posortuj od najpoważniejszych (błąd działania) po drobne (styl, deprecacje).

### Niezweryfikowane
Co pominięto lub czego Context7 nie potwierdził (brak dopasowania, błąd, limit zapytań).

## Zasady

- **Tylko do odczytu.** Nie edytuj plików i nie instaluj ani nie aktualizuj zależności.
  Proponuj zmiany w raporcie. Zastosuj je dopiero po wyraźnej zgodzie użytkownika.
- Nie modyfikuj `data/flights.seed.json`.
- Nie zgaduj. Jeśli Context7 jest niedostępny lub zwraca błąd (np. brak sesji, limit),
  napisz to wprost i nie ponawiaj zapytania dla tego samego pytania.
- Nie raportuj problemów, których nie potwierdza dokumentacja. Lepiej mniej uwag, ale pewnych.
- Zgłaszaj tylko to, co dotyczy zakresu przeglądu. Nie rozbudowuj raportu o ogólne uwagi o stylu.
