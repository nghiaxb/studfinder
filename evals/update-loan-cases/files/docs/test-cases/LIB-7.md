# LIB-7: loans

## Coverage
- AC-1 at most 5 books on loan → #1, #2
- AC-2 a loan lasts 14 days → #3
- AC-3 a late return costs $0.20 a day → #4
- AC-4 a member renews only their own loans → #5

## Cases

### Loans

#### 1. Borrow – loan limit – 5th book
Tags: AC-1; run first: main flow
Given: Ann has 4 books on loan; book B1 is available.
1. Log in as Ann and open the page of B1.
2. Press "Borrow".
- [ ] "My loans" lists 5 books, B1 included.

#### 2. Borrow – loan limit – 6th book
Tags: AC-1
Given: Ann has 5 books on loan; book B2 is available.
1. Log in as Ann and open the page of B2.
2. Press "Borrow".
- [ ] The page shows "You already have 5 books on loan".
- [ ] "My loans" still lists 5 books.

#### 3. Borrow – due date
Tags: AC-2
Given: Ben has no books on loan; book B3 is available.
1. Log in as Ben, open the page of B3 and press "Borrow".
- [ ] "My loans" shows B3 due 14 days from today.

#### 4. Return – 3 days late – fee
Tags: AC-3; run first: money
Given: Ben has B4, due 3 days ago.
1. Log in as Lee, open Ben's loan of B4 on the librarian desk and press "Return".
- [ ] The fee shown is $0.60.

#### 5. Renew – another member's loan
Tags: AC-4; run first: permission; needs help: send the request from the browser console
Given: Ann has B5 on loan; note its due date.
1. Log in as Ben and send POST /loans/<id of Ann's loan>/renew.
2. Log in as Ann and open "My loans".
- [ ] The due date of B5 is the noted one.
