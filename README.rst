==============
Sciwork portal
==============

This repository is for the website for the sciwork portal. Check-ins
to the repository will be automatically deployed to the website by
`Netlify <https://www.netlify.com>`__.

The website is built by using `Next.js <https://nextjs.org>`__.  The
flow for contribution is:

1. Clone the repository
2. Run a local devserver
3. Edit the content
4. File a pull request (PR) against ``develop`` branch
5. Resolve discussions in the PR review
6. PR is merged, done

.. note::

  Do NOT file PR against the ``master`` branch.

Before you start, make sure you have the following installed:

1. ``node`` (v22.13.1). We recommend using `nvm <https://github.com/nvm-sh/nvm>`__ to manage your node versions. Once you have ``nvm`` installed, run ``nvm install v22.13.1`` to install node. Then use `avn <https://github.com/wbyoung/avn>`__ to automatically switch to the correct node version when you enter the project directory.
2. ``pnpm``

Install the necessary dependencies via:

.. code-block:: bash
  pnpm install

In the working copy root, run the following command for the local devserver:

.. code-block:: bash

  env SITEURL=http://localhost:8000 make devserver [PORT=8000]

You can start editing the page by modifying ``app/page.tsx``. The page auto-updates as you edit the file.

To generate static html files for the site, run:

.. code-block:: bash

  make html

The generated files will be in the ``output/`` directory.

Run ``pnpm test`` for unit tests. Run ``pnpm test:integration`` to rebuild the
static site and verify the exported agenda compatibility with swmailer.

Cookie consent deployment
=========================

The cookie banner stays hidden until the production Netlify snippet loads
``/ga-destroyer.js``. After deploying the code, replace both the CookieYes
snippet and the existing Google Analytics snippet with this one synchronous
snippet:

.. code-block:: html

  <script src="/ga-destroyer.js" data-measurement-id="YOUR_GA_MEASUREMENT_ID"></script>

Do not keep a separate GA or Google Tag Manager snippet: it could send requests
before consent. Set the production measurement ID in the Netlify snippet, not
in the repository. The script loads GA only on page loads after the visitor
accepts and only when a valid measurement ID is configured. Verify first-visit, accept, and reject
behavior in production before cancelling CookieYes. Deploy previews and local
development do not show the banner unless the snippet is explicitly injected.

Branch convention
=================

The ``master`` branch is deployed to the official website https://sciwork.dev
and https://swportal.netlify.app.

The ``develop`` branch is deployed to the under development
https://develop--swportal.netlify.app.

Other branches are deployed to https://{branch}--swportal.netlify.app.  Replace
``/`` in the branch name with ``-``.

Pull requests are deployed to
https://deploy-preview-{id}--swportal.netlify.app.  ``{id}`` is the PR ID.

Changes for improvement
-----------------------

To add contents or website features, create a branch named like
``feature/your-addition``.

New blog entries
----------------

To add a new blog entry, the branch name should be
``feature/blog/entry-name``.

New event entries
-----------------

To add a new event entry, the branch name should be
``feature/event/entry-name``.

Create an MDX file in the appropriate ``contents/`` event directory.
Use a descriptive title and quoted start date in the frontmatter. Add
the time, venue, registration URL, and map URLs when available. Write
the agenda and event-specific content in the body. The website generates
the repeated event details from the frontmatter.

See `Creating Event Articles <contents/README.md>`__ for an example,
the supported fields, and sprint compatibility with swmailer.

Bugfix
------

If you want to fix bugs or typographical errors, create a branch named like
``bugfix/your-fix``.

Writing content
===============

For detailed instructions on how to write and organize content for this website,
please refer to `contents/README.md <contents/README.md>`__.
The website's visual conventions are documented in
`DESIGN.md <DESIGN.md>`__.
