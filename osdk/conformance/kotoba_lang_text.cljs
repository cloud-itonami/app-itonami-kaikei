(ns kotoba.lang.text
  "Loaded by extract.cljs (load-string): the subset of kotoba.lang.text that
  src/kaikei/core.cljk calls, mapped to clojure.string so stock nbb can run the
  implementation without the kbb engine."
  (:require [clojure.string :as s]))

(def blank? s/blank?)
(def replace s/replace)
(def trim s/trim)
(def re-find cljs.core/re-find)
(def re-matches cljs.core/re-matches)
(defn pad-left [x n c]
  (let [x (str x)]
    (str (apply str (repeat (- n (count x)) c)) x)))
