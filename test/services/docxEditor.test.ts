import { describe, expect, it } from 'vitest';
import { buildModificationMap } from '../../services/docxEditor';

describe('buildModificationMap', () => {
  it('maps modified summary, titles, and bullets to their originals', () => {
    const resumeData = {
      summary: '新的摘要',
      _originalSummary: '旧的摘要',
      sections: [
        {
          id: 'exp-1',
          type: 'experience',
          title: '工作经历',
          items: [
            {
              id: 'item-1',
              title: '新的职位名',
              _originalTitle: '旧的职位名',
              bullets: [
                { id: 'b-1', raw: '优化后的内容', _originalRaw: '原始内容' },
                { id: 'b-2', raw: '未修改', _originalRaw: '未修改' },
              ],
            },
          ],
        },
      ],
    };

    const map = buildModificationMap(resumeData);

    expect(map.get('旧的摘要')).toBe('新的摘要');
    expect(map.get('旧的职位名')).toBe('新的职位名');
    expect(map.get('原始内容')).toBe('优化后的内容');
    expect(map.get('未修改')).toBeUndefined();
  });

  it('returns an empty map when nothing changed', () => {
    const resumeData = {
      sections: [
        {
          id: 'exp-1',
          type: 'experience',
          title: '工作经历',
          items: [
            {
              id: 'item-1',
              title: '职位',
              bullets: [{ id: 'b-1', raw: '内容', _originalRaw: '内容' }],
            },
          ],
        },
      ],
    };

    expect(buildModificationMap(resumeData).size).toBe(0);
  });
});
