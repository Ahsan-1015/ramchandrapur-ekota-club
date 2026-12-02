import { Model } from 'mongoose';
import { MemberDocument } from './schemas/member.schema';

/**
 * Generates the next sequential membership ID (e.g. REC-2026-0012)
 * using the highest existing numeric suffix rather than total document count,
 * preventing collisions if earlier member records were deleted.
 */
export async function generateNextMembershipId(
  memberModel: Model<MemberDocument>,
): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `REC-${year}-`;
  const existing = await memberModel
    .find({ membershipId: new RegExp(`^${prefix}\\d+$`) })
    .select('membershipId')
    .lean()
    .exec();

  let maxNum = 0;
  for (const doc of existing) {
    const num = Number.parseInt(doc.membershipId.slice(prefix.length), 10);
    if (!Number.isNaN(num) && num > maxNum) {
      maxNum = num;
    }
  }

  return `${prefix}${(maxNum + 1).toString().padStart(4, '0')}`;
}
