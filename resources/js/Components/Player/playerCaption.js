/** One line describing what the player is doing. */
export function playerCaption(t, status, error, station) {
    switch (status) {
        case 'loading':
            return t('player.connecting');
        case 'buffering':
            return t('player.buffering');
        case 'playing':
            return t(station?.bitrate >= 128 ? 'player.streamingQuality' : 'player.streamingLive');
        case 'paused':
            return t('player.paused');
        case 'error':
            return t(`player.errors.${error ?? 'unsupported'}`);
        default:
            return t('player.pressPlay');
    }
}
