update profile
set summary = '4th-year BS Information Technology student at University of St. La Salle, Bacolod City. Former Quality Assurance Specialist at G.O. Green Ent. Inc., with prior roles in IT maintenance, team leadership, content writing, and customer assistance.',
    updated_at = now()
where id = 1;

update experiences
set period = '2025'
where title ilike '%Quality Assurance%'
  and period ilike '%Present%';
