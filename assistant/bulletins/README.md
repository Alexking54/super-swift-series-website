# Bulletins

Each bulletin is one Markdown file in this folder, named by number and date, for example:

    001-2027-01-15.md

Start the file with a title line, then the text exactly as published:

    # Bulletin 001 (15 January 2027): Approved coil-over kits
    Applies to: Super Swift Open Cup
    Changes: C11(a)

    ...bulletin text...

The chatbot reads every bulletin in this folder (this README is skipped). Where a bulletin
changes a regulation, the chatbot treats the bulletin as the current rule, and a later
bulletin over an earlier one. Rebuild and push the site after adding one.
