(ns extract
  "Run the implementation (src/kaikei/core.cljk — the same pure functions the
  aiueos guest is checked against) for the OSDK conformance gate.

    cd osdk/conformance && nbb extract.cljs '<request json>'

  Request: {\"root\": \"…\", \"defs\": [\"classes\"], \"calls\": [[\"fn\", arg…], …]}.
  Prints {\"defs\": {…}, \"calls\": [result…]} as JSON. Keyword results come back
  as their name. Strings in calls are passed as vectors of code points when the
  function takes `codes` (see registration-format?), which the caller does.

  It runs from this directory so the repository's nbb.edn (git deps through
  babashka) is not read; core.cljk needs only the text shim."
  (:require ["fs" :as fs]))

(def request (js->clj (js/JSON.parse (peek (vec (js->clj js/process.argv)))) :keywordize-keys true))

(load-string (fs/readFileSync "kotoba_lang_text.cljs" "utf8"))
(load-string (fs/readFileSync (str (:root request) "/src/kaikei/core.cljk") "utf8"))

(defn- ->json [v]
  (cond
    (keyword? v) (name v)
    (map? v) (into {} (map (fn [[k x]] [(->json k) (->json x)])) v)
    (coll? v) (mapv ->json v)
    :else v))

(defn- core-var [n]
  (or (resolve (symbol "kaikei.core" n))
      (throw (ex-info (str "kaikei.core/" n " not found") {:name n}))))

(let [defs (into {} (map (fn [n] [n (->json @(core-var n))])) (:defs request))
      calls (mapv (fn [[f & args]] (->json (apply @(core-var f) args))) (:calls request))]
  (println (js/JSON.stringify (clj->js {:defs defs :calls calls}))))
