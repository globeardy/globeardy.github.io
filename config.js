/* Settings. The key is Supabase's publishable key, which is safe to be public: it can only call the functions in setup.sql.
   Leave url and key empty only for a test copy: it then ranks against made-up players. */
window.GLOBEARDY = {
  url: 'https://rgjmgmzgyppcnqxsushu.supabase.co',
  key: 'sb_publishable_bWI8KxTWBXo8cPj1V61xvg_kkseYgOy',
  site: '',                 /* address in copied results. Empty means wherever the game is being played */
  choose: false,            /* true: players pick from all five categories. false: the day sets the order */
  showEndingButton: false,  /* "Watch the perfect ending" on the home screen */
};
