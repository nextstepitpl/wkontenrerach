# Git: gałęzie (branches)

> Notatka z nauki GitHuba na projekcie RunwayBriefing. Repo: https://github.com/nextstepitpl/wkontenrerach

## Czym jest gałąź

Gałąź to osobna linia historii commitów. Pozwala próbować zmian bez ruszania głównej wersji kodu (`main`).

**Analogia:** `main` to dokument z wersją finalną. Robisz jego kopię `refaktor`, poprawiasz ją, a oryginał leży bezpieczny. Jeśli zmiany się podobają, wklejasz je do oryginału (*merge*). Jeśli nie, wyrzucasz kopię. Git robi to szybko i bez kopiowania plików.

```
main:        A---B---C---D
                          \
refactor:                  E
```

`main` kończy się na `D`. Gałąź `refactor` odeszła od `D` i ma własny commit `E`, którego `main` jeszcze nie zna.

## Po co używać gałęzi

- Nieudany eksperyment nie psuje `main`: wracasz na `main` i gałąź kasujesz.
- W jednym repo możesz prowadzić kilka niezależnych zadań naraz.
- W zespole każdy pracuje na swojej gałęzi, a zmiany łączy się po sprawdzeniu (zwykle przez Pull Request).
- `main` zawsze zawiera kod, który działa.

## Podstawowe komendy

| Komenda | Co robi |
|---|---|
| `git branch` | Lista gałęzi lokalnych. Gwiazdka `*` oznacza bieżącą. |
| `git branch -a` | Lista wszystkich gałęzi, także zdalnych (z GitHuba). |
| `git switch nazwa` | Przełącza na istniejącą gałąź. |
| `git switch -c nazwa` | Tworzy nową gałąź i od razu się na nią przełącza. |
| `git merge nazwa` | Wkleja zmiany z gałęzi `nazwa` do tej, na której stoisz. |
| `git branch -d nazwa` | Kasuje gałąź, ale tylko jeśli jest już zmergowana. |
| `git branch -D nazwa` | Kasuje gałąź na siłę, także z niezmergowanymi zmianami. |
| `git push -u origin nazwa` | Wysyła nową gałąź na GitHub i zapamiętuje powiązanie. |

Starsza forma `git checkout nazwa` robi to samo co `git switch`, ale `switch` jest czytelniejszy.

## Typowy przebieg pracy

```
git switch main                      # zacznij od main
git pull                             # pobierz najnowszą wersję z GitHuba
git switch -c feature/nazwa          # nowa gałąź na nowe zadanie

# ... edytujesz pliki ...

git status                           # co się zmieniło
git add plik1 plik2                  # co wchodzi do commita
git commit -m "feat: opis zmiany"    # zapis lokalny
git push -u origin feature/nazwa     # wysyłka gałęzi na GitHub (pierwszy raz)

# po sprawdzeniu zmian:
git switch main
git merge feature/nazwa              # wklej zmiany do main
git push                             # wyślij zaktualizowany main
git branch -d feature/nazwa          # posprzątaj gałąź
```

## Konwencja nazw gałęzi

Prefiks mówi, co to za zadanie:

- `feature/…` nowa funkcja, np. `feature/sortowanie-lotow`
- `fix/…` poprawka błędu, np. `fix/status-po-polnocy`
- `refactor/…` zmiana struktury kodu bez zmiany działania, np. `refactor/compute-flight-status`
- `chore/…` porządki, konfiguracja, np. `chore/hooki`

## Ważne zasady

- **Pliki zależą od gałęzi.** Ten sam plik wygląda inaczej zależnie od tego, na której gałęzi stoisz. Po `git switch main` zobaczysz starą wersję, po powrocie na gałąź nową.
- **Niezacommitowane zmiany idą z Tobą.** Przy przełączaniu gałęzi git zabierze ze sobą niezapisane zmiany albo odmówi przełączenia, jeśli kolidują. Przed przełączeniem zrób commit.
- **`commit` to tylko Twój komputer.** Na GitHubie zmiany pojawiają się dopiero po `git push`.
- **Zawsze sprawdzaj, gdzie stoisz.** `git branch` albo `git status` (pierwsza linia: `On branch …`) pokazują bieżącą gałąź.

## Fast-forward: merge bez commita scalającego

Jeśli `main` od utworzenia gałęzi nie dostał nowych commitów, git nie musi łączyć dwóch historii. Po prostu przesuwa wskaźnik `main` do przodu, na koniec gałęzi. Komunikat wygląda tak:

```
Updating 44a72dc..5e6a66d
Fast-forward
```

```
przed:   main                    po:                         main
           ↓                                                   ↓
   A---B---C                         A---B---C---D---E
            \
             D---E  ← gałąź
```

- Historia zostaje prostą linią, bez dodatkowego commita scalającego.
- Gdy `main` w międzyczasie poszedł do przodu, fast-forward nie jest możliwy. Git tworzy wtedy **merge commit**, który łączy obie linie.
- Wymuszenie merge commita nawet przy możliwym fast-forward: `git merge --no-ff nazwa`.

## Sprzątanie po merge

Zmergowana gałąź nie jest już potrzebna, bo jej commity są w `main`. Kasowanie gałęzi nie usuwa commitów.

```
git branch -d nazwa                       # kasuje gałąź lokalnie
git push origin --delete nazwa            # kasuje gałąź na GitHubie
git branch -a                             # sprawdź, co zostało
```

- `-d` (małe) jest bezpieczne: git odmówi, jeśli gałąź ma niezmergowane zmiany.
- Nie da się skasować gałęzi, na której stoisz. Najpierw `git switch main`.
- Po skasowaniu na GitHubie lokalne ślady zdalnych gałęzi czyści `git fetch --prune`.

## Konflikty przy merge

Gdy dwie gałęzie zmieniły te same linie tego samego pliku, `git merge` zgłosi konflikt. Wtedy:

1. `git status` pokaże pliki z konfliktem (`both modified`).
2. W pliku znajdziesz znaczniki `<<<<<<<`, `=======`, `>>>>>>>`. Zostaw właściwą wersję, a znaczniki usuń.
3. `git add plik` oznacza konflikt jako rozwiązany.
4. `git commit` kończy merge.

Gdy się pogubisz, `git merge --abort` wraca do stanu sprzed merge.

## Przykład z tego projektu

- `main` zawiera sortowanie FlightBoard i hooki (commity `a7162a3` i `44a72dc`).
- Gałąź `refactor/compute-flight-status` zawiera refaktor `computeFlightStatus` w `lib/flights.ts`: funkcje `isDeparted`, `isBoarding`, `isDelayed`.
- Po zacommitowaniu i sprawdzeniu zmiany łączymy je z `main` przez `git merge`.

## Przydatne komendy do podglądu

```
git log --oneline --graph --all      # historia z rysunkiem gałęzi
git diff main..nazwa                 # czym gałąź różni się od main
git branch -vv                       # gałęzie z informacją o powiązaniu z GitHubem
```

## Powiązane tematy do nauczenia

- Pull Request na GitHubie (połączenie gałęzi z przeglądem kodu)
- `git pull` i `git fetch`
- `.gitignore`
- `git stash` (schowek na niezacommitowane zmiany)
