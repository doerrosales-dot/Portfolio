alter table experiences
  add column if not exists category text not null default 'General';

alter table skills
  add column if not exists category text not null default 'General';

update experiences
set category = 'Quality Assurance'
where title ilike '%Quality Assurance%';

update experiences
set category = 'IT Support & Maintenance'
where title ilike '%I.T. Maintenance%'
   or title ilike '%IT Maintenance%'
   or title ilike '%Computer Technician%';

update experiences
set category = 'Leadership'
where title ilike '%Team Leader%';

update experiences
set category = 'Content Writing'
where title ilike '%Content Writer%';

update experiences
set category = 'Customer Support'
where title ilike '%Customer Assistance%';

update skills
set category = 'Quality Assurance'
where label ilike '%Quality Assurance%'
   or label ilike '%Test Automation%'
   or label ilike '%Website Testing%';

update skills
set category = 'Technical Skills'
where label ilike '%Programming%'
   or label ilike '%Network%';

update skills
set category = 'IT Support & Maintenance'
where label ilike '%IT Maintenance%'
   or label ilike '%Technical Support%'
   or label ilike '%Troubleshooting%';

update skills
set category = 'Documentation & Writing'
where label ilike '%Content Writing%'
   or label ilike '%written English%';

update skills
set category = 'Customer Support'
where label ilike '%Customer Assistance%'
   or label ilike '%Customer Support%';

update skills
set category = 'Professional'
where label ilike '%Adaptable%'
   or label ilike '%dependable%';

update profile
set summary = '4th-year BS Information Technology student at University of St. La Salle, Bacolod City. Currently a Quality Assurance Specialist at G.O. Green Ent. Inc., with prior roles in IT maintenance, team leadership, content writing, and customer assistance.',
    updated_at = now()
where id = 1;
