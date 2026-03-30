// Supabase Client – wird von allen Übungen und dem Admin-Dashboard genutzt

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Ergebnis einer Übung speichern
 */
async function saveResult({ studentAlias, exerciseId, exerciseTitle, subject, classGroup, score, maxScore, timeSeconds, attemptNumber, answers }) {
  const { data, error } = await supabase
    .from('exercise_results')
    .insert([{
      student_alias: studentAlias,
      exercise_id: exerciseId,
      exercise_title: exerciseTitle,
      subject: subject || 'español',
      class_group: classGroup || null,
      score: score,
      max_score: maxScore,
      time_seconds: timeSeconds || null,
      attempt_number: attemptNumber || 1,
      answers: answers || null,
    }]);

  if (error) {
    console.error('Fehler beim Speichern:', error);
    return { success: false, error };
  }
  return { success: true, data };
}

/**
 * Vorherige Versuche eines Schülers für eine Übung zählen
 */
async function getAttemptCount(studentAlias, exerciseId) {
  const { count, error } = await supabase
    .from('exercise_results')
    .select('*', { count: 'exact', head: true })
    .eq('student_alias', studentAlias)
    .eq('exercise_id', exerciseId);

  if (error) return 0;
  return count || 0;
}

/**
 * Alle Ergebnisse laden (Admin)
 */
async function getAllResults({ exerciseId, classGroup, limit = 200 }) {
  let query = supabase
    .from('exercise_results')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (exerciseId) query = query.eq('exercise_id', exerciseId);
  if (classGroup) query = query.eq('class_group', classGroup);

  const { data, error } = await query;
  if (error) {
    console.error('Fehler beim Laden:', error);
    return [];
  }
  return data || [];
}

/**
 * Statistiken für eine Übung (Admin)
 */
async function getExerciseStats(exerciseId) {
  const results = await getAllResults({ exerciseId });
  if (!results.length) return null;

  const scores = results.map(r => r.percentage);
  const times = results.filter(r => r.time_seconds).map(r => r.time_seconds);

  return {
    totalAttempts: results.length,
    uniqueStudents: new Set(results.map(r => r.student_alias)).size,
    avgScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    bestScore: Math.max(...scores),
    worstScore: Math.min(...scores),
    avgTime: times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null,
  };
}
