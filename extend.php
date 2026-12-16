<?php
use Flarum\Api\Resource;
use Flarum\Api\Schema;
use Flarum\Extend;
use Flarum\Foundation\ValidationException;

$settings = (new Extend\Settings())
    ->serializeToForum('statusTextEnabled', 'clarkwinkelmann-status.enableText', 'boolval')
    ->serializeToForum('staffBadgeTitle', 'serakoi-flarumstaffbadge.staffBadge')
    ->serializeToForum('staffBadgeColor', 'serakoi-flarumstaffbadge.staffBadgeTextColor')
    ->serializeToForum('staffBadgeBg', 'serakoi-flarumstaffbadge.staffBadgeTextBg');
foreach (['showInUserCard', 'showInUserCardPopover', 'showInUserPost'] as $flag) {
    $settings->serializeToForum($flag, 'foskym-nickname-group-formatter.'.$flag, 'boolval');
}
return [
    $settings,
    (new Extend\Frontend('forum'))->js(__DIR__.'/forum.js')->css(__DIR__.'/forum.less'),
    (new Extend\Frontend('admin'))->js(__DIR__.'/admin.js'),
    (new Extend\ApiResource(Resource\GroupResource::class))->fields(fn () => [
        Schema\Str::make('displayStyle')->nullable()->writable()->get(fn ($g) => $g->display_style)
            ->set(fn ($g, $value) => $g->display_style = trim($value ?? '') === '' ? null : $value),
    ]),
    (new Extend\ApiResource(Resource\UserResource::class))->fields(function () {
        $canSee = fn ($u, $c) => $c->getActor()->hasPermission('clarkwinkelmann-status.see');
        $canEdit = fn ($u, $c) => $c->getActor()->hasPermission('clarkwinkelmann-status.mod') ||
            ($u->id === $c->getActor()->id && $c->getActor()->hasPermission('clarkwinkelmann-status.set'));
        $text = (bool) resolve('flarum.settings')->get('clarkwinkelmann-status.enableText');
        $fields = [
            Schema\Boolean::make('clarkwinkelmannStatusCanEdit')->get($canEdit),
            Schema\Str::make('clarkwinkelmannStatusEmoji')->nullable()->maxLength(16)->visible($canSee)->writable($canEdit)
                ->get(fn ($u) => $u->clarkwinkelmann_status_emoji)
                ->set(function ($u, $value) {
                    $list = resolve('flarum.settings')->get('clarkwinkelmann-status.onlyCountries') ? 'flags' : 'all';
                    if ($value !== null && !in_array($value, json_decode(file_get_contents(__DIR__.'/emojis/'.$list.'.json'), true, flags: JSON_THROW_ON_ERROR), true)) {
                        throw new ValidationException(['clarkwinkelmannStatusEmoji' => 'Invalid status']);
                    }
                    $u->clarkwinkelmann_status_emoji = $value;
                }),
            Schema\Str::make('clarkwinkelmannStatusText')->nullable()->maxLength(250)
                ->visible(fn ($u, $c) => $text && $canSee($u, $c))->writable(fn ($u, $c) => $text && $canEdit($u, $c))
                ->get(fn ($u) => $u->clarkwinkelmann_status_text)->set(fn ($u, $value) => $u->clarkwinkelmann_status_text = $value),
        ];
        foreach (['staffBadge', 'tagList'] as $key) {
            $can = 'canEdit'.ucfirst($key);
            $permission = fn ($u, $c) => $c->getActor()->can('serakoi-flarumstaffbadge.'.$can, $u);
            $fields[] = Schema\Boolean::make($can)->get($permission);
            $fields[] = Schema\Str::make($key)->nullable()->maxLength(150)->writable($permission)
                ->get(fn ($u) => $u->$key)->set(function ($u, $value) use ($key) {
                    if ($key === 'staffBadge' && !in_array($value, [null, 'true', 'false'], true)) {
                        throw new ValidationException([$key => 'Expected true, false or null']);
                    }
                    $u->$key = $value;
                });
        }
        return $fields;
    }),
];
