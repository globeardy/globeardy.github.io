/* Settings. The key is Supabase's publishable key, which is safe to be public: it can only call the two functions in setup.sql.
   Leave url and key empty and the game ranks people against a simulated crowd. */
window.GLOBEARDY = {
  url: 'https://rgjmgmzgyppcnqxsushu.supabase.co',
  key: 'sb_publishable_bWI8KxTWBXo8cPj1V61xvg_kkseYgOy',
  site: '',                 /* address in copied results. Empty means wherever the game is being played */
  minGames: 10,             /* real games needed before the simulated crowd is dropped */
  showEndingButton: false,  /* "Watch the perfect ending" on the home screen */
};
