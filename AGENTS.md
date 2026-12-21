<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Both public and signed-in submissions run the shared inline Gemini reviewer through the AI Gateway SDK; no Edge Functions, because server functions own app logic.
- Review reasons are fetched only by authenticated owner/admin reads; public listing reads omit them to avoid exposing review notes.
- Promotional image uploads use a public server function that signs only its newly created object; clients cannot read or sign arbitrary stored objects.
