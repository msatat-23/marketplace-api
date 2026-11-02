type CursorPayload = {
    createdAt: string;
    id: string;
};

export const encodeCursor = (payload: CursorPayload): string => {
    return Buffer.from(JSON.stringify(payload)).toString('base64url');
};

export const decodeCursor = (cursor: string): CursorPayload => {
    const parsed = JSON.parse(
        Buffer.from(cursor, 'base64url').toString('utf8')
    ) as CursorPayload;

    if (!parsed?.createdAt || !parsed?.id) {
        throw new Error('INVALID_CURSOR');
    }

    return parsed;
};