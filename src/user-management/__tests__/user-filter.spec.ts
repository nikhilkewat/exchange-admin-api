import { UserFilterDto } from '../dto/user.dto';

describe('UserFilterDto', () => {
  it('should allow username filter', () => {
    const filterDto = new UserFilterDto();
    filterDto.username = 'John';
    
    expect(filterDto.username).toBe('John');
  });

  it('should allow phone filter', () => {
    const filterDto = new UserFilterDto();
    filterDto.phone = '+1234567890';
    
    expect(filterDto.phone).toBe('+1234567890');
  });

  it('should allow accountStatus filter', () => {
    const filterDto = new UserFilterDto();
    filterDto.accountStatus = 'Active';
    
    expect(filterDto.accountStatus).toBe('Active');
  });

  it('should allow all filters together', () => {
    const filterDto = new UserFilterDto();
    filterDto.username = 'John';
    filterDto.phone = '+1234567890';
    filterDto.accountStatus = 'Active';
    filterDto.email = 'john@example.com';
    
    expect(filterDto.username).toBe('John');
    expect(filterDto.phone).toBe('+1234567890');
    expect(filterDto.accountStatus).toBe('Active');
    expect(filterDto.email).toBe('john@example.com');
  });
});