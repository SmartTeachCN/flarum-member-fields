<?php
use Illuminate\Database\Schema\Builder;

return ['up' => function (Builder $schema) {
    foreach (['clarkwinkelmann_status_emoji' => 16, 'clarkwinkelmann_status_text' => 250, 'staffBadge' => 150, 'tagList' => 150] as $key => $size) {
        if (!$schema->hasColumn('users', $key)) {
            $schema->table('users', fn ($table) => $table->string($key, $size)->nullable());
        }
    }
    if (!$schema->hasColumn('groups', 'display_style')) {
        $schema->table('groups', fn ($table) => $table->mediumText('display_style')->nullable());
    }
}];
