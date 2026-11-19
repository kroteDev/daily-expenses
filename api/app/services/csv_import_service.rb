# frozen_string_literal: true

require "csv"
require "digest"

class CsvImportService
  EXPECTED_HEADERS = [
    "Data de Compra",
    "Nome no Cartão",
    "Final do Cartão",
    "Categoria",
    "Descrição",
    "Parcela",
    "Valor (em US$)",
    "Cotação (em R$)",
    "Valor (em R$)"
  ].freeze

  def initialize(user)
    @user = user
  end

  def call(file)
    return empty_result(["No file provided"]) unless file.present?

    counts = Hash.new(0)
    new_merchants = Hash.new(0)
    errors = []

    default_category = @user.categories.find_or_create_by!(name: "Sem categoria")
    resolver = MerchantCategoryResolver.new(@user, default_category)

    CSV.foreach(file.path, col_sep: ";", headers: true, encoding: "UTF-8") do |row|
      result = process_row(row, resolver)

      case result
      when Hash
        counts[:created] += 1
        if resolver.learned?(result[:merchant_key])
          counts[:categorized] += 1
        else
          counts[:uncategorized] += 1
          new_merchants[result[:merchant_key]] += 1
        end
      when :skipped then counts[:skipped] += 1
      when :duplicate then counts[:duplicates] += 1
      else errors << result if result.is_a?(String)
      end
    end

    {
      created: counts[:created],
      skipped: counts[:skipped],
      duplicates: counts[:duplicates],
      categorized: counts[:categorized],
      uncategorized: counts[:uncategorized],
      new_merchants: new_merchants.sort_by { |name, count| [-count, name] }.map { |name, count| { name: name, count: count } },
      errors: errors
    }
  rescue CSV::MalformedCSVError => e
    empty_result(["Malformed CSV: #{e.message}"])
  end

  private

  def empty_result(errors)
    {
      created: 0, skipped: 0, duplicates: 0, categorized: 0, uncategorized: 0,
      new_merchants: [], errors: errors
    }
  end

  def process_row(row, resolver)
    description = row["Descrição"].to_s.strip
    date_string = row["Data de Compra"].to_s.strip
    amount_string = row["Valor (em R$)"].to_s.strip
    usd_string = row["Valor (em US$)"].to_s.strip

    return :skipped if description.blank? || date_string.blank? || amount_string.blank?

    amount_cents = parse_amount(amount_string)
    usd_value = parse_amount(usd_string)

    return :skipped if amount_cents <= 0
    return :skipped if usd_value > 0

    date = parse_date(date_string)
    return "Invalid date: #{date_string}" unless date

    import_hash = Digest::SHA256.hexdigest(
      [@user.id, description.downcase, date.to_s, amount_cents.to_s].join("|")
    )

    existing = @user.expenses.exists?(import_hash: import_hash)
    return :duplicate if existing

    merchant_key = MerchantKey.for(description)
    expense = @user.expenses.build(
      name: description,
      date: date,
      price_cents: amount_cents,
      category_id: resolver.category_id_for(merchant_key),
      import_hash: import_hash
    )

    if expense.save
      { merchant_key: merchant_key }
    else
      expense.errors.full_messages.join(", ")
    end
  rescue StandardError => e
    "Row error: #{e.message}"
  end

  def parse_amount(value)
    digits = value.to_s.gsub(/[^0-9,.\-]/, "")
    return 0 unless digits.match?(/\d/)

    negative = digits.start_with?("-")
    digits = digits.delete("-")

    decimal = decimal_separator_for(digits)
    integer_part, fraction_part = decimal ? digits.rpartition(decimal).values_at(0, 2) : [digits, nil]
    amount = BigDecimal("#{integer_part.delete('.,').presence || 0}.#{fraction_part.presence || 0}")
    cents = (amount * 100).round.to_i

    negative ? -cents : cents
  end

  def decimal_separator_for(digits)
    last_dot = digits.rindex(".")
    last_comma = digits.rindex(",")

    if last_dot && last_comma
      last_dot > last_comma ? "." : ","
    elsif last_comma
      digits.count(",") == 1 ? "," : nil
    elsif last_dot
      digits.count(".") == 1 && digits[(last_dot + 1)..].length.between?(1, 2) ? "." : nil
    end
  end

  def parse_date(value)
    Date.strptime(value, "%d/%m/%Y")
  rescue Date::Error
    nil
  end
end
