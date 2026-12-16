# Member Fields

Provides status, staff labels and group display templates on Flarum 2. Staff labels sit across the bottom edge of profile and hover card avatars. Posts show a smaller label below the avatar at widths of 768px and above. Personal labels stay beside the author name. Status emoji and text remain visible on user cards for viewers with permission. Check status visibility and editing with separate accounts. The emoji lists come from `clarkwinkelmann/flarum-ext-status` at `2df3bbaa4269502ee3dc8e80d5449d8ff2348424`. Copyright 2020 David Sevilla Martín, distributed under [MIT](emojis/LICENSE.txt).

`smartteachcn/flarum-member-fields` · `0.1.0` · extension ID `smartteachcn-member-fields`

Requires Flarum `^2.0.2` and PHP `^8.3` through Core. Development baseline is Core 2.0.2 and PHP 8.5.

## Install from source

Use a disposable Flarum installation first. Back up the database and assets before enabling. From the forum root, place the checkout in a sibling directory and select a reviewed commit. Keep the checkout available to Composer.

```sh
git clone --branch main https://github.com/SmartTeachCN/flarum-member-fields.git ../flarum-member-fields
read -r -p "Reviewed commit SHA " revision
git -C ../flarum-member-fields checkout --detach "${revision:?}"
composer config repositories.flarum-member-fields path ../flarum-member-fields
composer require "smartteachcn/flarum-member-fields:0.1.0"
php flarum extension:enable smartteachcn-member-fields
php flarum migrate -n
php flarum cache:clear
```

## Development and checks

Run `composer validate --no-check-publish` and `git ls-files -z '*.php' | xargs -0 -n 1 php -l` in the checkout. The extension uses its source files directly. No Node build is required.

Before publishing, repeat the functional checks above in a fresh forum and record the exact commit and dependency lock. This development checkout carries no stable release designation.

### Staging regression checks

Enable the profile button in Follow Users. Use a profile with a post and a short bio containing a long URL. Repeat both checks in light and dark themes as a member who can follow the author, a member who cannot, the author, and a guest. Only eligible viewers should see Follow.

- **Profile header** — Open the author's posts page on desktop, tablet and phone. On wider screens, Follow sits below the avatar and the details fill the next column. On phones the card stays in one column. Check that hiding Follow leaves no empty row.
- **Post avatar preview** — On the same page, click the post avatar and keep the pointer over it until the preview opens. Repeat on each device that supports the preview. Check the floating card separately. The bio should wrap within the card without unexpected scrolling, and Follow should stay under the avatar on desktop and tablet. Open the follow options and dismiss them, then move away and reopen the preview.

## License

[MIT](LICENSE.md). Retain all applicable third-party notices.
