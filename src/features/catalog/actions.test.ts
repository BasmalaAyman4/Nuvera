import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  permission: vi.fn(),
  revalidate: vi.fn(),
  prepare: vi.fn(),
  upload: vi.fn(),
  remove: vi.fn(),
  update: vi.fn(),
  insert: vi.fn(),
  single: vi.fn(),
}));
vi.mock('@/features/access-control/server', () => ({
  requirePermission: mocks.permission,
}));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidate }));
vi.mock('./prepare-reference-image', () => ({
  prepareReferenceImage: mocks.prepare,
}));
import { saveReference } from './actions';
const input = {
  module: 'brands',
  id: '11111111-1111-4111-8111-111111111111',
  data: { name_en: 'Brand', name_ar: 'علامة' },
};
function media() {
  const form = new FormData();
  form.set('image', new File(['test'], 'image.png', { type: 'image/png' }));
  return form;
}
beforeEach(() => {
  vi.resetAllMocks();
  const query = {
    update: mocks.update,
    insert: mocks.insert,
    eq: vi.fn(),
    select: vi.fn(),
    single: mocks.single,
  };
  mocks.update.mockReturnValue(query);
  mocks.insert.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  query.select.mockReturnValue(query);
  mocks.single.mockResolvedValue({ error: null });
  mocks.upload.mockResolvedValue({ error: null });
  mocks.remove.mockResolvedValue({ error: null });
  mocks.prepare.mockResolvedValue(Buffer.from('optimized-webp'));
  mocks.permission.mockResolvedValue({
    user: { id: '56d2f209-d1b7-499b-943a-c16781f94ffd' },
    client: {
      from: () => query,
      storage: { from: () => ({ upload: mocks.upload, remove: mocks.remove }) },
    },
  });
});
describe('Reference image saves', () => {
  it('preserves the existing image when only names change', async () => {
    expect(await saveReference(input)).toEqual({ success: true });
    expect(mocks.update).toHaveBeenCalledWith(input.data);
    expect(mocks.upload).not.toHaveBeenCalled();
    expect(mocks.permission).toHaveBeenCalledWith('products.update');
  });
  it('clears the image only on explicit removal', async () => {
    await saveReference({ ...input, removeImage: true });
    expect(mocks.update).toHaveBeenCalledWith({
      ...input.data,
      image_path: null,
    });
  });
  it.each(['brands', 'product_types'])(
    'uploads and attaches an optimized image for %s',
    async (module) => {
      expect(await saveReference({ ...input, module }, media())).toEqual({
        success: true,
      });
      expect(mocks.update).toHaveBeenCalledWith(
        expect.objectContaining({
          image_path: expect.stringContaining(`/${module}/`),
        }),
      );
      expect(mocks.remove).not.toHaveBeenCalled();
    },
  );
  it('does not change the record when uploading fails', async () => {
    mocks.upload.mockResolvedValue({ error: { message: 'offline' } });
    expect(await saveReference(input, media())).toHaveProperty('error');
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it('cleans up only the new upload when saving fails', async () => {
    mocks.single.mockResolvedValue({ error: { code: '23505' } });
    expect(await saveReference(input, media())).toEqual({
      error: 'This name already exists.',
    });
    expect(mocks.remove).toHaveBeenCalledWith([mocks.upload.mock.calls[0][0]]);
  });
  it('checks permissions before processing or uploading images', async () => {
    mocks.permission.mockRejectedValue(new Error('Denied'));
    await expect(saveReference(input, media())).rejects.toThrow('Denied');
    expect(mocks.prepare).not.toHaveBeenCalled();
    expect(mocks.upload).not.toHaveBeenCalled();
  });
  it('rejects image changes on other reference modules', async () => {
    expect(
      await saveReference({ ...input, module: 'sizes' }, media()),
    ).toHaveProperty('error');
    expect(mocks.upload).not.toHaveBeenCalled();
  });
});
