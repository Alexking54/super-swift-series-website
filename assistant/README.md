# Regulation chatbot: what it knows

`knowledge.md` is what the chatbot answers from. It is generated; don't edit it by hand.
It is rebuilt from these files every time the site is built (`build_knowledge.py`):

- `series-facts.md`: confirmed public series information (calendar, entry fees, licences,
  store, contact). Update it when anything the public should know changes.
- `bulletins/`: one Markdown file per published bulletin (see bulletins/README.md).
  Bulletins override the regulations they change.
- `sources.json`: the regulations PDFs (in `regs/`) the chatbot reads. When a new version is
  released, add the PDF to `regs/`, point this file at it and update the link on the site.
  Only list documents released to the public.

After pushing, the live chatbot picks up the change within about 15 minutes.
Anything the chatbot can't answer from these files, it sends to info@superswift.racing.
