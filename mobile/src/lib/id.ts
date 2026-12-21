/**
 * UUID v4 dari JavaScript murni (tanpa modul native), untuk ID alamat dan nama file foto.
 * Bukan untuk keamanan: token tautan kurir tetap dibuat oleh database.
 */
export function uuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
}