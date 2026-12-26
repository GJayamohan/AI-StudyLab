import { route } from "@/lib/api";
import { query } from "@/lib/db";

// GET /api/student/courses  only the courses this student is enrolled in
export const GET = route(["student"], async ({ user, req }) => {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  const courses = await query(
    `SELECT c.id, c.code, c.title, c.description, u.name AS instructor,
            (SELECT COUNT(*)::int FROM materials m WHERE m.course_id = c.id) AS materials,
            (SELECT COUNT(*)::int FROM assessments a WHERE a.course_id = c.id AND a.status IN ('published', 'closed')) AS assessments
       FROM courses c
       JOIN enrollments e ON e.course_id = c.id AND e.student_id = $1
       LEFT JOIN users u ON u.id = c.instructor_id
      WHERE ($2 = '' OR c.title ILIKE '%' || $2 || '%' OR c.code ILIKE '%' || $2 || '%')
      ORDER BY c.code`,
    [user.id, q],
  );
  return { courses };
});
