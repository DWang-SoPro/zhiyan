import { describe, expect, it } from 'vitest';
import { HOLLAND_TYPES } from '../../constants/careerData';

describe('career data copy', () => {
  it('uses the updated Holland S display name everywhere in career data', () => {
    const allText = JSON.stringify(HOLLAND_TYPES);
    const socialType = HOLLAND_TYPES.find((item) => item.code === 'S');

    expect(allText).not.toContain('表演组织组');
    expect(socialType?.scenario).toContain('演出服务组');
    expect(socialType?.name).toContain('社会型');
  });
});
